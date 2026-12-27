/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 97.9607250755287, "KoPercent": 2.039274924471299};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.819128171763175, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.4636363636363636, 500, 1500, "see books"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/107b12aa-ecdb-477f-919f-c8b9ba8bce70"], "isController": false}, {"data": [0.5714285714285714, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.5714285714285714, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [0.9615384615384616, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [0.9615384615384616, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/a00d79f9-a2c7-41d0-b0aa-574019ab2969"], "isController": false}, {"data": [0.7857142857142857, 500, 1500, "goToProfile"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=a69f1304-43d8-4813-a4b3-f4c15fd7071e"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.7, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/4091eb98-5b09-4553-9998-a47bb8760d2d"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/8ba61ebf-f784-4984-aa4c-c3f7968c0936"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.7, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/9907210c-5721-4c87-88ae-ac306a44bc07"], "isController": false}, {"data": [0.8, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.4642857142857143, 500, 1500, "deleteBooks"], "isController": true}, {"data": [0.9117647058823529, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/613f4846-a5ab-4e04-a138-d283d58a1417"], "isController": false}, {"data": [0.8421052631578947, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.21052631578947367, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=ecec278e-cfb9-4990-85d1-af5444d170bb"], "isController": false}, {"data": [0.7, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/0a3a45ce-e75f-4b68-ad07-e5d6052b3356"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=1bd4fe9f-169c-4f7d-b125-2a336ff9cbd8"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/3023c363-dd88-4d7c-a609-7f839ff548b9"], "isController": false}, {"data": [0.9230769230769231, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.3125, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/717f2e4b-fbc6-4d75-a577-46246c922f2e"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/7e3e6ed3-1330-41af-8984-dfc842bebb0e"], "isController": false}, {"data": [0.4523809523809524, 500, 1500, "register"], "isController": true}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/2f75fd18-0b85-4ae6-bc7d-c9eb750262a0"], "isController": false}, {"data": [0.975, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.95, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=9907210c-5721-4c87-88ae-ac306a44bc07"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.4523809523809524, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=107b12aa-ecdb-477f-919f-c8b9ba8bce70"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=0a3a45ce-e75f-4b68-ad07-e5d6052b3356"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.5416666666666666, 500, 1500, "deleteAccount"], "isController": true}, {"data": [0.47368421052631576, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=a00d79f9-a2c7-41d0-b0aa-574019ab2969"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=4091eb98-5b09-4553-9998-a47bb8760d2d"], "isController": false}, {"data": [0.34375, 500, 1500, "addBook"], "isController": true}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/a69f1304-43d8-4813-a4b3-f4c15fd7071e"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.8454545454545455, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.8934426229508197, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [0.9615384615384616, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=613f4846-a5ab-4e04-a138-d283d58a1417"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/ecec278e-cfb9-4990-85d1-af5444d170bb"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=3023c363-dd88-4d7c-a609-7f839ff548b9"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/1bd4fe9f-169c-4f7d-b125-2a336ff9cbd8"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=2f75fd18-0b85-4ae6-bc7d-c9eb750262a0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=7e3e6ed3-1330-41af-8984-dfc842bebb0e"], "isController": false}, {"data": [0.95, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.975, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1324, 27, 2.039274924471299, 277.84063444108693, 80, 4035, 101.0, 679.0, 839.0, 1172.0, 5.165377923081124, 694.1026417699222, 3.785274082745531], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 55, 0, 0.0, 1257.181818181818, 982, 1623, 1278.0, 1468.0, 1528.8, 1623.0, 0.23988450651395474, 288.6612343843364, 1.1795102444314083], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/107b12aa-ecdb-477f-919f-c8b9ba8bce70", 2, 0, 0.0, 205.5, 178, 233, 205.5, 233.0, 233.0, 233.0, 0.015485629335976213, 0.02619249024405352, 0.009625588937840684], "isController": false}, {"data": ["deleteBook", 14, 2, 14.285714285714286, 595.5714285714286, 86, 1110, 542.0, 1098.5, 1110.0, 1110.0, 0.0794912559618442, 0.015658712809448104, 0.05348581577901431], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 14, 2, 14.285714285714286, 595.5714285714286, 86, 1110, 542.0, 1098.5, 1110.0, 1110.0, 0.08048058405909574, 0.015853597194676782, 0.05415148673507516], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 13, 0, 0.0, 136.15384615384613, 82, 263, 85.0, 259.4, 263.0, 263.0, 0.0935709555753894, 0.035848247703912706, 0.05276018573834682], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 13, 0, 0.0, 99.07692307692308, 81, 254, 87.0, 189.59999999999994, 254.0, 254.0, 0.0935709555753894, 0.06953857147741342, 0.046968233560302886], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 13, 0, 0.0, 189.46153846153848, 83, 588, 89.0, 461.1999999999999, 588.0, 588.0, 0.09345727205411895, 2.1370628401305525, 0.054416114459996695], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 13, 0, 0.0, 159.76923076923077, 81, 562, 85.0, 440.39999999999986, 562.0, 562.0, 0.09357230259843087, 6.499936175142158, 0.05439171255308428], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/a00d79f9-a2c7-41d0-b0aa-574019ab2969", 3, 0, 0.0, 292.3333333333333, 185, 451, 241.0, 451.0, 451.0, 451.0, 0.026616745481807452, 0.026694724228336186, 0.017068681184622618], "isController": false}, {"data": ["goToProfile", 14, 2, 14.285714285714286, 250.21428571428572, 82, 648, 193.5, 579.5, 648.0, 648.0, 0.07978526366180166, 0.16333272307104876, 0.05156879555596081], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=a69f1304-43d8-4813-a4b3-f4c15fd7071e", 1, 0, 0.0, 1090.0, 1090, 1090, 1090.0, 1090.0, 1090.0, 1090.0, 0.9174311926605505, 0.16574684633027523, 0.6325258027522935], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 20, 0, 0.0, 98.74999999999999, 82, 322, 85.0, 112.60000000000005, 311.64999999999986, 322.0, 0.09668421485166225, 0.07185223388878414, 0.04853094378296327], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 20, 0, 0.0, 104.4, 81, 254, 86.0, 237.00000000000026, 253.75, 254.0, 0.096685617047608, 0.025870956124066983, 0.05514101597246394], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 5, 0, 0.0, 534.8, 404, 676, 581.0, 676.0, 676.0, 676.0, 0.02585408985847471, 7.6019608549688975, 0.014744910622411359], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 5, 0, 0.0, 655.4, 564, 811, 592.0, 811.0, 811.0, 811.0, 0.025868402264002565, 23.276433828950363, 0.014727811054603024], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/4091eb98-5b09-4553-9998-a47bb8760d2d", 3, 0, 0.0, 326.0, 177, 574, 227.0, 574.0, 574.0, 574.0, 0.03853960586829732, 0.024777253121708077, 0.024714525898615145], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 5, 0, 0.0, 152.6, 84, 260, 88.0, 260.0, 260.0, 260.0, 0.025933475448778793, 0.045890095227721854, 0.014359649003376539], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/8ba61ebf-f784-4984-aa4c-c3f7968c0936", 1, 0, 0.0, 922.0, 922, 922, 922.0, 922.0, 922.0, 922.0, 1.0845986984815619, 0.34635134219088937, 0.647158012472885], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 17, 0, 0.0, 123.2941176470588, 84, 328, 87.0, 267.19999999999993, 328.0, 328.0, 0.08886426245275818, 0.06604072629545799, 0.04460569423898214], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 17, 0, 0.0, 134.29411764705884, 82, 264, 86.0, 258.4, 264.0, 264.0, 0.0888647269761947, 0.023778257022927102, 0.05068066460361104], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 17, 0, 0.0, 107.0, 82, 274, 85.0, 270.0, 274.0, 274.0, 0.08877979998433298, 0.023928930464527248, 0.0521928121001645], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 17, 0, 0.0, 144.1176470588235, 82, 272, 85.0, 260.0, 272.0, 272.0, 0.08886565603763721, 0.023952071353894405, 0.05233006893622582], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 5, 0, 0.0, 86.4, 82, 89, 87.0, 89.0, 89.0, 89.0, 0.025932937423821998, 0.01927242712844584, 0.014561952166696921], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 15, 0, 0.0, 448.8666666666667, 82, 836, 577.0, 808.4, 836.0, 836.0, 0.09267153501130593, 50.04159721128183, 0.04970235061348556], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 20, 0, 0.0, 120.04999999999998, 82, 261, 84.5, 257.5, 260.85, 261.0, 0.09668514964444036, 0.026059669240103066, 0.056840293052688576], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/9907210c-5721-4c87-88ae-ac306a44bc07", 3, 0, 0.0, 902.0, 282, 2112, 312.0, 2112.0, 2112.0, 2112.0, 0.018747070770192158, 0.025844350492110608, 0.012022047336353694], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 15, 0, 0.0, 360.9333333333333, 82, 656, 421.0, 641.6, 656.0, 656.0, 0.09267038995700094, 16.358893982757127, 0.04979223491634953], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 20, 0, 0.0, 94.65, 81, 251, 84.0, 124.00000000000009, 244.8499999999999, 251.0, 0.0966846822457918, 0.02605954326156107, 0.0569344369084106], "isController": false}, {"data": ["deleteBooks", 14, 2, 14.285714285714286, 781.1428571428571, 88, 2466, 566.5, 1940.0, 2466.0, 2466.0, 0.08033787816186935, 0.015825486044162878, 0.054571028009227376], "isController": true}, {"data": ["https://demoqa.com/books?book=9781491950296", 17, 0, 0.0, 281.58823529411757, 171, 578, 186.0, 536.4, 578.0, 578.0, 0.08873901854645488, 0.1375281469074452, 0.19957613253172418], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/613f4846-a5ab-4e04-a138-d283d58a1417", 3, 0, 0.0, 354.33333333333337, 177, 699, 187.0, 699.0, 699.0, 699.0, 0.0413633355393779, 0.034482910910269136, 0.02652531608482241], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 19, 0, 0.0, 462.7368421052632, 108, 2974, 252.0, 1093.0, 2974.0, 2974.0, 0.08401057648941909, 0.0516041529412545, 0.037985250893165075], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 15, 0, 0.0, 86.80000000000001, 83, 97, 85.0, 93.4, 97.0, 97.0, 0.09268527787046306, 0.06888036763615468, 0.046523664868572276], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 15, 0, 0.0, 166.33333333333334, 82, 279, 114.0, 267.6, 279.0, 279.0, 0.09267210754906988, 0.10831052569797543, 0.04818225591711407], "isController": false}, {"data": ["login", 19, 0, 0.0, 1953.2105263157894, 1115, 7768, 1608.0, 2493.0, 7768.0, 7768.0, 0.08370044052863436, 26.465699855451543, 0.16281060710352424], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 20, 0, 0.0, 108.89999999999999, 85, 326, 88.0, 245.30000000000035, 322.79999999999995, 326.0, 0.09342607428307166, 0.07563497615299454, 0.03321004984281063], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=ecec278e-cfb9-4990-85d1-af5444d170bb", 1, 0, 0.0, 568.0, 568, 568, 568.0, 568.0, 568.0, 568.0, 1.7605633802816902, 0.31807053257042256, 1.2138259242957747], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 15, 0, 0.0, 546.2, 171, 927, 690.0, 897.0, 927.0, 927.0, 0.09261831990367696, 66.53964208808002, 0.1940824129387793], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/0a3a45ce-e75f-4b68-ad07-e5d6052b3356", 3, 0, 0.0, 461.0, 427, 511, 445.0, 511.0, 511.0, 511.0, 0.015920862698480087, 0.021948194507833065, 0.010209667811199797], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=1bd4fe9f-169c-4f7d-b125-2a336ff9cbd8", 1, 0, 0.0, 1414.0, 1414, 1414, 1414.0, 1414.0, 1414.0, 1414.0, 0.7072135785007072, 0.12776807814710042, 0.48759061173974544], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/3023c363-dd88-4d7c-a609-7f839ff548b9", 3, 0, 0.0, 321.6666666666667, 186, 538, 241.0, 538.0, 538.0, 538.0, 0.02764161721888475, 0.027722598519330705, 0.01772590687539159], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 13, 0, 0.0, 341.61538461538464, 169, 672, 338.0, 608.4, 672.0, 672.0, 0.09339952725470052, 8.728870602139567, 0.20821948394965045], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 8, 3, 37.5, 512.0, 82, 900, 677.5, 900.0, 900.0, 900.0, 0.039762617175462485, 29.73518601759993, 0.06583256552133762], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/717f2e4b-fbc6-4d75-a577-46246c922f2e", 1, 0, 0.0, 284.0, 284, 284, 284.0, 284.0, 284.0, 284.0, 3.5211267605633805, 1.1244223151408452, 2.1009848151408455], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/7e3e6ed3-1330-41af-8984-dfc842bebb0e", 3, 0, 0.0, 260.6666666666667, 183, 414, 185.0, 414.0, 414.0, 414.0, 0.040951717924566935, 0.02632800875684235, 0.026261355570116166], "isController": false}, {"data": ["register", 21, 6, 28.571428571428573, 687.0952380952382, 111, 1581, 690.0, 1143.0, 1537.9999999999993, 1581.0, 0.08640375239153243, 0.02714582176140221, 0.03898294297352342], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/2f75fd18-0b85-4ae6-bc7d-c9eb750262a0", 3, 0, 0.0, 319.66666666666663, 176, 583, 200.0, 583.0, 583.0, 583.0, 0.02401421641611834, 0.024084570565774937, 0.015399741647055057], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818", 20, 0, 0.0, 230.29999999999998, 166, 584, 176.0, 363.00000000000006, 573.0499999999998, 584.0, 0.09664496987093064, 0.14978082732926457, 0.21735680235620436], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 16, 0, 0.0, 90.875, 86, 109, 88.0, 107.6, 109.0, 109.0, 0.09036586881134995, 0.07015709541506174, 0.03212224242903455], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 20, 0, 0.0, 320.35, 171, 836, 258.5, 784.3000000000006, 835.0, 836.0, 0.11207558377369699, 13.564461935629389, 0.2491930557968294], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 13, 0, 0.0, 106.76923076923077, 84, 262, 86.0, 227.19999999999996, 262.0, 262.0, 0.06294637453092847, 0.04677948341605132, 0.03159612940321995], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 13, 0, 0.0, 152.84615384615387, 81, 275, 89.0, 270.2, 275.0, 275.0, 0.06289642893429259, 0.016829708523433757, 0.03587061962658874], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 13, 0, 0.0, 114.30769230769229, 80, 252, 87.0, 250.8, 252.0, 252.0, 0.06289764617654885, 0.016952881196022934, 0.036976936521760165], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=9907210c-5721-4c87-88ae-ac306a44bc07", 1, 0, 0.0, 997.0, 997, 997, 997.0, 997.0, 997.0, 997.0, 1.0030090270812437, 0.18120768555667002, 0.6915277081243731], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 13, 0, 0.0, 117.38461538461539, 82, 263, 89.0, 255.4, 263.0, 263.0, 0.06294637453092847, 0.016966015010289312, 0.03706705453334947], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 2, 2, 100.0, 91.5, 88, 95, 91.5, 95.0, 95.0, 95.0, 0.02121318187121477, 0.006256231372174669, 0.013113226684061475], "isController": false}, {"data": ["https://demoqa.com/books", 55, 0, 0.0, 819.7090909090908, 646, 1275, 700.0, 1115.4, 1181.0, 1275.0, 0.24623484536451712, 294.5824801389212, 0.48621763410845076], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 21, 6, 28.571428571428573, 687.0952380952382, 111, 1581, 690.0, 1143.0, 1537.9999999999993, 1581.0, 0.08243667097169281, 0.02589946749836108, 0.03719310741105672], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=107b12aa-ecdb-477f-919f-c8b9ba8bce70", 1, 0, 0.0, 857.0, 857, 857, 857.0, 857.0, 857.0, 857.0, 1.1668611435239205, 0.21080987456242709, 0.8044960618436406], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 5, 0, 0.0, 85.0, 84, 88, 84.0, 88.0, 88.0, 88.0, 0.03917666324523807, 0.010559335015318076, 0.02306985150085797], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=0a3a45ce-e75f-4b68-ad07-e5d6052b3356", 1, 0, 0.0, 2466.0, 2466, 2466, 2466.0, 2466.0, 2466.0, 2466.0, 0.40551500405515006, 0.07326198803730738, 0.27958358678021084], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 5, 0, 0.0, 84.2, 81, 86, 85.0, 86.0, 86.0, 86.0, 0.0391763562854546, 0.010559252280063935, 0.023031412581878585], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 16, 0, 0.0, 179.12499999999997, 81, 586, 86.0, 575.5, 586.0, 586.0, 0.08728431228144826, 9.837907321108075, 0.05037600445149993], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 16, 0, 0.0, 195.1875, 81, 586, 87.0, 478.2000000000001, 586.0, 586.0, 0.08723814924266382, 3.226938288551083, 0.05043455503091502], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 5, 0, 0.0, 85.8, 82, 88, 87.0, 88.0, 88.0, 88.0, 0.0391763562854546, 0.010482735959193907, 0.022342765694048326], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 16, 0, 0.0, 93.4375, 82, 196, 85.0, 128.80000000000007, 196.0, 196.0, 0.08736533452732624, 0.06492677692899929, 0.0438533026826618], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 5, 0, 0.0, 87.0, 84, 89, 87.0, 89.0, 89.0, 89.0, 0.03917512849442146, 0.02911354764087376, 0.019664078170051398], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 16, 0, 0.0, 138.3125, 82, 269, 85.5, 260.6, 269.0, 269.0, 0.08736438045003576, 0.03977894764143474, 0.04890784286424121], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 5, 0, 0.0, 89.4, 87, 92, 89.0, 92.0, 92.0, 92.0, 0.038103657189017, 0.02999174579526143, 0.013544659391408387], "isController": false}, {"data": ["deleteAccount", 12, 1, 8.333333333333334, 655.0, 86, 2112, 556.0, 1725.9000000000015, 2112.0, 2112.0, 0.07170429150184639, 0.013473731207500268, 0.04880069904215017], "isController": true}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 19, 0, 0.0, 1079.2105263157894, 751, 4035, 877.0, 1408.0, 4035.0, 4035.0, 0.08437844175222937, 0.043672435672540595, 0.03881078717314457], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 5, 0, 0.0, 174.8, 173, 178, 175.0, 178.0, 178.0, 178.0, 0.039148749588938124, 0.06067291562270001, 0.08804645537434035], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=a00d79f9-a2c7-41d0-b0aa-574019ab2969", 1, 0, 0.0, 446.0, 446, 446, 446.0, 446.0, 446.0, 446.0, 2.242152466367713, 0.40507637331838564, 1.5458590246636772], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=4091eb98-5b09-4553-9998-a47bb8760d2d", 1, 0, 0.0, 495.0, 495, 495, 495.0, 495.0, 495.0, 495.0, 2.0202020202020203, 0.36497790404040403, 1.392834595959596], "isController": false}, {"data": ["addBook", 64, 14, 21.875, 937.8593749999999, 446, 3415, 796.5, 1473.5, 2018.5, 3415.0, 0.27257936744550537, 72.34936695837628, 0.9936652581624743], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/a69f1304-43d8-4813-a4b3-f4c15fd7071e", 3, 0, 0.0, 491.6666666666667, 191, 648, 636.0, 648.0, 648.0, 648.0, 0.03698772007693446, 0.030281287758297578, 0.023719338721211222], "isController": false}, {"data": ["https://demoqa.com/books-0", 55, 0, 0.0, 164.49090909090913, 83, 455, 88.0, 344.8, 364.59999999999985, 455.0, 0.24686481682630593, 0.18346106016095584, 0.11933406672755999], "isController": false}, {"data": ["https://demoqa.com/books-3", 55, 0, 0.0, 479.07272727272726, 403, 693, 426.0, 604.4, 663.3999999999999, 693.0, 0.2467728836981833, 72.55942143816993, 0.12410940928180117], "isController": false}, {"data": ["https://demoqa.com/books-1", 55, 0, 0.0, 146.92727272727276, 82, 338, 90.0, 257.0, 269.19999999999993, 338.0, 0.24718101290284888, 0.4373945267382443, 0.1202110785406433], "isController": false}, {"data": ["https://demoqa.com/books-2", 55, 0, 0.0, 647.5090909090908, 563, 858, 590.0, 819.0, 823.0, 858.0, 0.24664119535776427, 221.9281811318925, 0.12380231876356526], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 20, 0, 0.0, 88.85, 84, 104, 88.0, 98.30000000000001, 103.75, 104.0, 0.11542612439473426, 0.086231430822238, 0.041030380155940696], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 183, 14, 7.6502732240437155, 188.29508196721304, 82, 2502, 91.0, 320.79999999999995, 531.9999999999991, 2162.6399999999985, 0.7634383930247596, 1.5269338223024134, 0.3703934262948207], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 13, 0, 0.0, 103.99999999999999, 84, 254, 91.0, 193.99999999999994, 254.0, 254.0, 0.06602168558441887, 0.05112812174652751, 0.0234686460475864], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 13, 0, 0.0, 88.69230769230771, 85, 97, 88.0, 94.6, 97.0, 97.0, 0.09750316885298772, 0.07912610675471952, 0.03465932955321048], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 13, 0, 0.0, 275.9230769230769, 166, 510, 207.0, 486.0, 510.0, 510.0, 0.0628693574751666, 0.09743522491512638, 0.14139465846221552], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=613f4846-a5ab-4e04-a138-d283d58a1417", 1, 0, 0.0, 565.0, 565, 565, 565.0, 565.0, 565.0, 565.0, 1.7699115044247788, 0.3197594026548673, 1.2202710176991152], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 16, 0, 0.0, 322.81249999999994, 170, 675, 336.0, 670.8, 675.0, 675.0, 0.08719773721871918, 13.158098098135602, 0.193320959883591], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/ecec278e-cfb9-4990-85d1-af5444d170bb", 3, 0, 0.0, 295.0, 184, 515, 186.0, 515.0, 515.0, 515.0, 0.03858570528238305, 0.03216731485292416, 0.024744088348403196], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=3023c363-dd88-4d7c-a609-7f839ff548b9", 1, 0, 0.0, 557.0, 557, 557, 557.0, 557.0, 557.0, 557.0, 1.7953321364452424, 0.32435199730700176, 1.2377973518850987], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/1bd4fe9f-169c-4f7d-b125-2a336ff9cbd8", 3, 0, 0.0, 463.66666666666663, 270, 825, 296.0, 825.0, 825.0, 825.0, 0.05921481159820777, 0.03845493136016422, 0.0379730399897361], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 17, 0, 0.0, 110.17647058823528, 85, 260, 92.0, 213.59999999999997, 260.0, 260.0, 0.08917284319742343, 0.07393334362755126, 0.03169815910533411], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 15, 0, 0.0, 88.79999999999998, 84, 94, 88.0, 92.8, 94.0, 94.0, 0.0905709593276012, 0.07031632096234662, 0.03219514569848324], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=2f75fd18-0b85-4ae6-bc7d-c9eb750262a0", 1, 0, 0.0, 769.0, 769, 769, 769.0, 769.0, 769.0, 769.0, 1.3003901170351106, 0.2349337613784135, 0.8965580299089727], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 20, 0, 0.0, 94.50000000000001, 82, 246, 87.0, 91.9, 238.2999999999999, 246.0, 0.11223659474171555, 0.08341020370941946, 0.05633750946996268], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 20, 0, 0.0, 118.55000000000001, 82, 253, 86.0, 246.8, 252.7, 253.0, 0.11213528000179417, 0.04684714139137455, 0.06301039073538317], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=7e3e6ed3-1330-41af-8984-dfc842bebb0e", 1, 0, 0.0, 529.0, 529, 529, 529.0, 529.0, 529.0, 529.0, 1.890359168241966, 0.34151996691871456, 1.303314035916824], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 20, 0, 0.0, 200.34999999999997, 83, 751, 88.0, 680.800000000001, 749.8, 751.0, 0.11223785446117411, 10.126408322016015, 0.06501903834606297], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 20, 0, 0.0, 183.54999999999998, 81, 569, 87.0, 423.4000000000002, 562.1499999999999, 569.0, 0.11212899319377011, 3.3241647441216373, 0.06506547632396308], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 6, 22.22222222222222, 0.45317220543806647], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 2, 7.407407407407407, 0.1510574018126888], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 1, 3.7037037037037037, 0.0755287009063444], "isController": false}, {"data": ["401/Unauthorized", 18, 66.66666666666667, 1.3595166163141994], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1324, 27, "401/Unauthorized", 18, "406/Not Acceptable", 6, "Test failed: code expected to contain /200/", 2, "Test failed: code expected to contain /204/", 1, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 14, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 8, 3, "Test failed: code expected to contain /200/", 2, "Test failed: code expected to contain /204/", 1, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 2, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 21, 6, "406/Not Acceptable", 6, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 183, 14, "401/Unauthorized", 14, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
