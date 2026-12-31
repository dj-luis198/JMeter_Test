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

    var data = {"OkPercent": 98.00295857988165, "KoPercent": 1.9970414201183433};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.8280456852791879, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.49122807017543857, 500, 1500, "see books"], "isController": true}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/a37ea3e3-c71b-4e92-b775-07e56bbd16c8"], "isController": false}, {"data": [0.7, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.7, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=a21443af-7045-452b-a051-aea4573f8814"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=178dc544-2ff4-4a09-a6a8-9d6a6061b813"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/6c5c5f3d-a384-46fe-a228-472f449ee3c7"], "isController": false}, {"data": [0.875, 500, 1500, "goToProfile"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=68a52410-6b78-4b3e-a060-a6a9236db8b3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.8571428571428571, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=33f37440-54f3-4a1f-8b8e-420a3c198e8a"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.7, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.75, 500, 1500, "deleteBooks"], "isController": true}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/6b458513-9f74-4006-9f61-346d8c33acc8"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/9b618510-22b6-4ce0-a959-6d7ee52a465f"], "isController": false}, {"data": [0.782608695652174, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.13043478260869565, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/9104292d-ed40-4ea8-a62d-42830ef75307"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=d53f6241-5926-4abc-b9ca-6b7a18588d2d"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=6c5c5f3d-a384-46fe-a228-472f449ee3c7"], "isController": false}, {"data": [0.6333333333333333, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=95415575-5c98-4626-9ab1-5ee8502ff862"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.35, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/fbecdb1b-5592-46f1-a895-c51ea825df85"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=bc892681-e411-457b-82d5-4c0e1823c236"], "isController": false}, {"data": [0.4375, 500, 1500, "register"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/639f1630-bb71-4e0c-bec9-ed37806324e1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=a37ea3e3-c71b-4e92-b775-07e56bbd16c8"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/178dc544-2ff4-4a09-a6a8-9d6a6061b813"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/95415575-5c98-4626-9ab1-5ee8502ff862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.4375, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.7857142857142857, 500, 1500, "deleteAccount"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/a21443af-7045-452b-a051-aea4573f8814"], "isController": false}, {"data": [0.4782608695652174, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=6b458513-9f74-4006-9f61-346d8c33acc8"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/33f37440-54f3-4a1f-8b8e-420a3c198e8a"], "isController": false}, {"data": [0.36885245901639346, 500, 1500, "addBook"], "isController": true}, {"data": [0.9912280701754386, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.9078212290502793, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=9b618510-22b6-4ce0-a959-6d7ee52a465f"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/ddd15946-e365-49cb-9aea-48a669047602"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/68a52410-6b78-4b3e-a060-a6a9236db8b3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/d53f6241-5926-4abc-b9ca-6b7a18588d2d"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/11ea08f5-482c-4115-b896-fff578ee485c"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/bc892681-e411-457b-82d5-4c0e1823c236"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=9104292d-ed40-4ea8-a62d-42830ef75307"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=fbecdb1b-5592-46f1-a895-c51ea825df85"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1352, 27, 1.9970414201183433, 254.48594674556168, 76, 1580, 87.5, 636.7, 775.3499999999999, 1056.0500000000004, 5.35473113467228, 742.653044544125, 3.917389187364102], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 57, 0, 0.0, 1161.0175438596495, 932, 1549, 1127.0, 1392.2, 1436.9999999999995, 1549.0, 0.24325812247406314, 292.7217409813118, 1.1960982877508868], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/a37ea3e3-c71b-4e92-b775-07e56bbd16c8", 3, 0, 0.0, 499.33333333333337, 175, 980, 343.0, 980.0, 980.0, 980.0, 0.03811944091486658, 0.02450712754129606, 0.02444508418043202], "isController": false}, {"data": ["deleteBook", 15, 1, 6.666666666666667, 510.9333333333333, 273, 803, 489.0, 792.2, 803.0, 803.0, 0.07382834417789678, 0.013900492927244627, 0.049944682575034205], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 15, 1, 6.666666666666667, 510.9333333333333, 273, 803, 489.0, 792.2, 803.0, 803.0, 0.07340419284749546, 0.0138206331845675, 0.04965774530457846], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 16, 0, 0.0, 99.25, 78, 239, 79.5, 236.9, 239.0, 239.0, 0.07825453264925829, 0.028285116110162815, 0.04421877827556355], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 16, 0, 0.0, 109.37499999999999, 78, 238, 80.5, 236.6, 238.0, 238.0, 0.07825606362217973, 0.05815709415671755, 0.039280875685351935], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=a21443af-7045-452b-a051-aea4573f8814", 1, 0, 0.0, 412.0, 412, 412, 412.0, 412.0, 412.0, 412.0, 2.4271844660194173, 0.43850500606796117, 1.6734299150485439], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 16, 0, 0.0, 167.625, 78, 537, 81.5, 328.4000000000002, 537.0, 537.0, 0.0782552981282311, 1.4578774809374984, 0.04566166077306453], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=178dc544-2ff4-4a09-a6a8-9d6a6061b813", 1, 0, 0.0, 428.0, 428, 428, 428.0, 428.0, 428.0, 428.0, 2.336448598130841, 0.4221122955607477, 1.6108717873831777], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 16, 0, 0.0, 167.37499999999997, 77, 691, 81.0, 375.3000000000003, 691.0, 691.0, 0.07825491538687274, 4.420643287501223, 0.04558501662916952], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/6c5c5f3d-a384-46fe-a228-472f449ee3c7", 3, 0, 0.0, 557.0, 268, 932, 471.0, 932.0, 932.0, 932.0, 0.0942092701921869, 0.04262724139555332, 0.06041414787715111], "isController": false}, {"data": ["goToProfile", 16, 2, 12.5, 182.31250000000003, 80, 290, 177.0, 274.6, 290.0, 290.0, 0.07798259038669617, 0.14783088835573707, 0.05040500684784622], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=68a52410-6b78-4b3e-a060-a6a9236db8b3", 1, 0, 0.0, 906.0, 906, 906, 906.0, 906.0, 906.0, 906.0, 1.1037527593818985, 0.19940845750551875, 0.7609857891832229], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 17, 0, 0.0, 80.17647058823529, 77, 83, 80.0, 82.2, 83.0, 83.0, 0.10197409857896095, 0.07578348536971609, 0.051186217450767506], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 17, 0, 0.0, 89.41176470588235, 77, 232, 80.0, 120.7999999999999, 232.0, 232.0, 0.10197654539455925, 0.036296339341951346, 0.05765470816712156], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 7, 0, 0.0, 445.0, 383, 558, 392.0, 558.0, 558.0, 558.0, 0.08848662587854579, 26.018006040792333, 0.05046502882135814], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 7, 0, 0.0, 656.4285714285714, 536, 721, 696.0, 721.0, 721.0, 721.0, 0.08822899204678658, 79.38860213372364, 0.05023193590163728], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 7, 0, 0.0, 191.99999999999997, 80, 240, 234.0, 240.0, 240.0, 240.0, 0.08891711654493491, 0.15734161638615435, 0.049234379961892664], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=33f37440-54f3-4a1f-8b8e-420a3c198e8a", 1, 0, 0.0, 425.0, 425, 425, 425.0, 425.0, 425.0, 425.0, 2.352941176470588, 0.4250919117647059, 1.6222426470588236], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 17, 0, 0.0, 80.3529411764706, 79, 83, 80.0, 83.0, 83.0, 83.0, 0.08483626600660725, 0.0630472640928009, 0.04258382883534778], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 17, 0, 0.0, 116.41176470588235, 77, 241, 80.0, 239.4, 241.0, 241.0, 0.08483795949736003, 0.030196231447934443, 0.04796502742262279], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 17, 0, 0.0, 134.94117647058823, 76, 552, 80.0, 301.5999999999998, 552.0, 552.0, 0.08476942715812989, 4.508308689427258, 0.049406629592508376], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 17, 0, 0.0, 158.23529411764707, 78, 555, 80.0, 363.79999999999984, 555.0, 555.0, 0.08476984985763653, 1.4876894387986617, 0.049489659013278946], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 7, 0, 0.0, 80.14285714285714, 78, 82, 80.0, 82.0, 82.0, 82.0, 0.08892163463370638, 0.06608336323852593, 0.04993158194763786], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 15, 0, 0.0, 482.5333333333333, 77, 796, 547.0, 784.6, 796.0, 796.0, 0.111185234600845, 66.7064356561782, 0.05899476966125566], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 17, 0, 0.0, 117.17647058823529, 77, 703, 80.0, 218.99999999999957, 703.0, 703.0, 0.10197715711680583, 5.423470689440565, 0.05943590510725597], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 15, 0, 0.0, 397.46666666666664, 79, 631, 543.0, 629.8, 631.0, 631.0, 0.1111835863377609, 21.80443316754625, 0.059102472815613136], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 17, 0, 0.0, 108.17647058823529, 77, 393, 80.0, 265.7999999999999, 393.0, 393.0, 0.10197654539455925, 1.7896625963528388, 0.05953513504393989], "isController": false}, {"data": ["deleteBooks", 14, 1, 7.142857142857143, 462.92857142857133, 80, 906, 426.5, 814.5, 906.0, 906.0, 0.0759169685269939, 0.014335047000737478, 0.05195461622616749], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/6b458513-9f74-4006-9f61-346d8c33acc8", 3, 0, 0.0, 341.33333333333337, 188, 646, 190.0, 646.0, 646.0, 646.0, 0.01786501196955802, 0.021115839342924863, 0.011456404160165789], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296", 17, 0, 0.0, 259.05882352941177, 158, 635, 165.0, 445.39999999999986, 635.0, 635.0, 0.08473520249221184, 6.086701713395638, 0.18929614485981308], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/9b618510-22b6-4ce0-a959-6d7ee52a465f", 3, 0, 0.0, 319.0, 186, 481, 290.0, 481.0, 481.0, 481.0, 0.024603877571105204, 0.029080950345274414, 0.01577787721844963], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 23, 0, 0.0, 507.13043478260875, 108, 1448, 456.0, 1038.4, 1371.199999999999, 1448.0, 0.10209834289950416, 0.06271470476932434, 0.04616360621335003], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 15, 0, 0.0, 92.66666666666667, 78, 241, 81.0, 159.40000000000003, 241.0, 241.0, 0.11118111403476262, 0.08262580837934996, 0.055807707630730466], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 15, 0, 0.0, 154.86666666666662, 79, 243, 84.0, 242.4, 243.0, 243.0, 0.11105352780039979, 0.14091362349152292, 0.057117374324424375], "isController": false}, {"data": ["login", 23, 0, 0.0, 1909.5652173913043, 1066, 3194, 1888.0, 2573.8, 3076.5999999999985, 3194.0, 0.10398347114910778, 38.00177764406232, 0.20936651602249662], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/9104292d-ed40-4ea8-a62d-42830ef75307", 3, 0, 0.0, 293.6666666666667, 179, 441, 261.0, 441.0, 441.0, 441.0, 0.04180718526157362, 0.026877991826695282, 0.02680994627776694], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 17, 0, 0.0, 110.70588235294117, 80, 250, 83.0, 244.4, 250.0, 250.0, 0.0989545740296631, 0.08011068542049873, 0.0351752587371068], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=d53f6241-5926-4abc-b9ca-6b7a18588d2d", 1, 0, 0.0, 397.0, 397, 397, 397.0, 397.0, 397.0, 397.0, 2.5188916876574305, 0.45507320528967254, 1.7366577455919394], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=6c5c5f3d-a384-46fe-a228-472f449ee3c7", 1, 0, 0.0, 208.0, 208, 208, 208.0, 208.0, 208.0, 208.0, 4.807692307692308, 0.8685772235576924, 3.3146784855769234], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 15, 0, 0.0, 597.7333333333333, 163, 875, 709.0, 866.0, 875.0, 875.0, 0.11098450656288382, 88.57470430721621, 0.2306758054700564], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=95415575-5c98-4626-9ab1-5ee8502ff862", 1, 0, 0.0, 537.0, 537, 537, 537.0, 537.0, 537.0, 537.0, 1.86219739292365, 0.33643214618249534, 1.2838978119180633], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 16, 0, 0.0, 318.0, 160, 772, 317.5, 566.2000000000003, 772.0, 772.0, 0.07822392576549445, 5.962592959663344, 0.1746765471225818], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 10, 3, 30.0, 542.1, 78, 801, 702.0, 799.8, 801.0, 801.0, 0.09659036028204386, 80.89670943808558, 0.1714950527624843], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/fbecdb1b-5592-46f1-a895-c51ea825df85", 3, 0, 0.0, 344.0, 175, 438, 419.0, 438.0, 438.0, 438.0, 0.08396540625262393, 0.03946811413697557, 0.05384500335861625], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=bc892681-e411-457b-82d5-4c0e1823c236", 1, 0, 0.0, 723.0, 723, 723, 723.0, 723.0, 723.0, 723.0, 1.3831258644536653, 0.2498811376210235, 0.953600449515906], "isController": false}, {"data": ["register", 24, 7, 29.166666666666668, 604.3333333333334, 140, 1099, 602.5, 883.0, 1056.25, 1099.0, 0.09648163632855214, 0.03029184187463819, 0.04352980076542098], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/639f1630-bb71-4e0c-bec9-ed37806324e1", 2, 0, 0.0, 877.0, 174, 1580, 877.0, 1580.0, 1580.0, 1580.0, 0.021185542985466717, 0.030195605456336597, 0.013168552842040592], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 17, 0, 0.0, 91.1764705882353, 79, 233, 82.0, 118.5999999999999, 233.0, 233.0, 0.0758028412688504, 0.0588508386804063, 0.026945541232286662], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818", 17, 0, 0.0, 217.11764705882354, 157, 783, 163.0, 407.79999999999967, 783.0, 783.0, 0.101925186912806, 7.321493211482772, 0.22769810396668846], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=a37ea3e3-c71b-4e92-b775-07e56bbd16c8", 1, 0, 0.0, 542.0, 542, 542, 542.0, 542.0, 542.0, 542.0, 1.8450184501845017, 0.33332852859778594, 1.2720537361623616], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/178dc544-2ff4-4a09-a6a8-9d6a6061b813", 3, 0, 0.0, 344.66666666666663, 172, 678, 184.0, 678.0, 678.0, 678.0, 0.026187150837988827, 0.026263871006459497, 0.016793192431913406], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 17, 0, 0.0, 257.7058823529412, 159, 486, 206.0, 482.0, 486.0, 486.0, 0.1202169562480995, 0.18631280231028705, 0.2703707521868879], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 10, 0, 0.0, 80.0, 78, 82, 79.5, 82.0, 82.0, 82.0, 0.04771834722732544, 0.03546256078124478, 0.02395237351059109], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 10, 0, 0.0, 79.80000000000001, 78, 81, 80.0, 81.0, 81.0, 81.0, 0.0477190303493033, 0.012768568667684672, 0.027214759496087038], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/95415575-5c98-4626-9ab1-5ee8502ff862", 3, 0, 0.0, 275.6666666666667, 172, 421, 234.0, 421.0, 421.0, 421.0, 0.0193864824520023, 0.02672583111465812, 0.012432086728660328], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 10, 0, 0.0, 79.4, 76, 82, 79.0, 82.0, 82.0, 82.0, 0.04771857493247822, 0.012861647149769518, 0.02805330284116395], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 10, 0, 0.0, 79.80000000000001, 79, 82, 79.5, 81.9, 82.0, 82.0, 0.04771834722732544, 0.01286158577611506, 0.02809976892390355], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 1, 1, 100.0, 80.0, 80, 80, 80.0, 80.0, 80.0, 80.0, 12.5, 3.6865234375, 7.72705078125], "isController": false}, {"data": ["https://demoqa.com/books", 57, 0, 0.0, 750.6491228070175, 612, 1213, 639.0, 1036.0, 1099.5, 1213.0, 0.24699810634785133, 295.4956056274402, 0.4877247764017143], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 24, 7, 29.166666666666668, 604.3333333333334, 140, 1099, 602.5, 883.0, 1056.25, 1099.0, 0.10015983840879404, 0.03144666801604227, 0.045189302094592626], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 9, 0, 0.0, 96.66666666666667, 77, 231, 80.0, 231.0, 231.0, 231.0, 0.04574425909548352, 0.012329507334329541, 0.02693729319782867], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 9, 0, 0.0, 80.33333333333331, 79, 84, 80.0, 84.0, 84.0, 84.0, 0.04574425909548352, 0.012329507334329541, 0.02689262106980574], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 17, 0, 0.0, 135.0588235294118, 78, 537, 80.0, 301.7999999999998, 537.0, 537.0, 0.07603610373113634, 4.043842675990034, 0.04431653885892172], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 17, 0, 0.0, 141.05882352941174, 78, 646, 80.0, 321.9999999999997, 646.0, 646.0, 0.07603542356203596, 1.3344024650013417, 0.044390395775561316], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 17, 0, 0.0, 99.17647058823529, 78, 240, 81.0, 234.4, 240.0, 240.0, 0.07603440333120139, 0.05650603606937916, 0.03816570635960695], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 9, 0, 0.0, 96.22222222222223, 78, 231, 80.0, 231.0, 231.0, 231.0, 0.04574495661853281, 0.012240349720193349, 0.026088920571506993], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 17, 0, 0.0, 116.17647058823528, 77, 239, 80.0, 237.4, 239.0, 239.0, 0.07603644382024984, 0.027063522857896833, 0.04298889476556175], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 9, 0, 0.0, 80.44444444444443, 79, 82, 80.0, 82.0, 82.0, 82.0, 0.04574449160080307, 0.03399566221504994, 0.022961590510559352], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 9, 0, 0.0, 81.66666666666667, 79, 83, 81.0, 83.0, 83.0, 83.0, 0.04583161464778404, 0.03607449356065814, 0.01629170676932948], "isController": false}, {"data": ["deleteAccount", 14, 1, 7.142857142857143, 485.99999999999994, 78, 980, 450.5, 829.0, 980.0, 980.0, 0.07392270852804046, 0.013814099898620286, 0.0503113746587675], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/a21443af-7045-452b-a051-aea4573f8814", 3, 0, 0.0, 256.0, 171, 401, 196.0, 401.0, 401.0, 401.0, 0.053877375094285404, 0.03463796087604612, 0.034550269835853596], "isController": false}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 23, 0, 0.0, 926.3478260869564, 743, 1527, 809.0, 1214.8000000000002, 1473.1999999999994, 1527.0, 0.10170106078628185, 0.052638244352274786, 0.04677851526400269], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 9, 0, 0.0, 178.88888888888889, 159, 314, 162.0, 314.0, 314.0, 314.0, 0.04572566632457094, 0.07086585200888094, 0.10283809525926453], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=6b458513-9f74-4006-9f61-346d8c33acc8", 1, 0, 0.0, 483.0, 483, 483, 483.0, 483.0, 483.0, 483.0, 2.070393374741201, 0.37404567805383027, 1.427439182194617], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/33f37440-54f3-4a1f-8b8e-420a3c198e8a", 3, 0, 0.0, 283.6666666666667, 219, 412, 220.0, 412.0, 412.0, 412.0, 0.02673582332967944, 0.026988212286893208, 0.01714504295555615], "isController": false}, {"data": ["addBook", 61, 15, 24.59016393442623, 758.9672131147543, 399, 1523, 665.0, 1212.2, 1372.8999999999999, 1523.0, 0.3012479566993101, 83.91558818509218, 1.0960749490100794], "isController": true}, {"data": ["https://demoqa.com/books-0", 57, 0, 0.0, 143.92982456140356, 78, 536, 82.0, 320.8, 325.2, 536.0, 0.24757313180011728, 0.18398745439442307, 0.11967646507915825], "isController": false}, {"data": ["https://demoqa.com/books-3", 57, 0, 0.0, 458.96491228070175, 384, 718, 397.0, 587.2, 639.1, 718.0, 0.2477765316501917, 72.85452726030881, 0.12461417363266478], "isController": false}, {"data": ["https://demoqa.com/books-1", 57, 0, 0.0, 130.73684210526318, 77, 330, 82.0, 240.0, 246.89999999999978, 330.0, 0.2481054752960943, 0.43903039183254183, 0.12066067060298336], "isController": false}, {"data": ["https://demoqa.com/books-2", 57, 0, 0.0, 597.9824561403508, 531, 794, 554.0, 731.0000000000001, 782.2, 794.0, 0.24761400018245242, 222.80351262315537, 0.12429062118533256], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 17, 0, 0.0, 83.52941176470587, 80, 99, 82.0, 91.8, 99.0, 99.0, 0.11248445067887675, 0.08403379372005929, 0.039984707077256966], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 179, 15, 8.379888268156424, 135.47486033519556, 79, 1048, 83.0, 247.0, 287.0, 1041.6, 0.732387911917056, 1.5848213372421298, 0.351517908469923], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 10, 0, 0.0, 114.4, 80, 242, 82.0, 242.0, 242.0, 242.0, 0.04999425066117396, 0.03871625075616304, 0.017771393789714183], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=9b618510-22b6-4ce0-a959-6d7ee52a465f", 1, 0, 0.0, 673.0, 673, 673, 673.0, 673.0, 673.0, 673.0, 1.4858841010401187, 0.2684458580980683, 1.0244474368499257], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 16, 0, 0.0, 83.62499999999999, 80, 92, 82.0, 89.9, 92.0, 92.0, 0.07546208737566441, 0.06123925254802455, 0.026824413871818213], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/ddd15946-e365-49cb-9aea-48a669047602", 1, 0, 0.0, 180.0, 180, 180, 180.0, 180.0, 180.0, 180.0, 5.555555555555555, 1.7740885416666667, 3.3148871527777777], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/68a52410-6b78-4b3e-a060-a6a9236db8b3", 3, 0, 0.0, 308.6666666666667, 206, 460, 260.0, 460.0, 460.0, 460.0, 0.02817271754033394, 0.028255254798752887, 0.018066488787258417], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/d53f6241-5926-4abc-b9ca-6b7a18588d2d", 3, 0, 0.0, 256.3333333333333, 187, 394, 188.0, 394.0, 394.0, 394.0, 0.048713160672241615, 0.031317868596249084, 0.031238582852967444], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 10, 0, 0.0, 161.79999999999998, 158, 167, 161.5, 166.7, 167.0, 167.0, 0.04769991032416859, 0.07392554461372612, 0.10727821628570337], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 17, 0, 0.0, 278.4117647058824, 158, 879, 169.0, 558.9999999999998, 879.0, 879.0, 0.07600754710232405, 5.459776498689988, 0.1697987993601953], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 17, 0, 0.0, 95.23529411764706, 80, 278, 82.0, 138.79999999999987, 278.0, 278.0, 0.09052231375033945, 0.07505219177152168, 0.03217785371594098], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 15, 0, 0.0, 83.93333333333335, 81, 104, 82.0, 94.4, 104.0, 104.0, 0.11422131522037099, 0.08867768125019036, 0.040602108144741245], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/11ea08f5-482c-4115-b896-fff578ee485c", 1, 0, 0.0, 203.0, 203, 203, 203.0, 203.0, 203.0, 203.0, 4.926108374384237, 1.573083435960591, 2.939308805418719], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/bc892681-e411-457b-82d5-4c0e1823c236", 3, 0, 0.0, 291.6666666666667, 174, 522, 179.0, 522.0, 522.0, 522.0, 0.025511071805163443, 0.02558581127334263, 0.016359639145889317], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=9104292d-ed40-4ea8-a62d-42830ef75307", 1, 0, 0.0, 397.0, 397, 397, 397.0, 397.0, 397.0, 397.0, 2.5188916876574305, 0.45507320528967254, 1.7366577455919394], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 17, 0, 0.0, 99.82352941176471, 78, 244, 81.0, 243.2, 244.0, 244.0, 0.12028500470526636, 0.08939149275459737, 0.06037743400244816], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 17, 0, 0.0, 118.52941176470587, 78, 236, 80.0, 235.2, 236.0, 236.0, 0.12028840915041004, 0.03218654697969956, 0.06860198334359323], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 17, 0, 0.0, 119.70588235294116, 77, 242, 80.0, 241.2, 242.0, 242.0, 0.12028840915041004, 0.03242148527882146, 0.07071642803569028], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=fbecdb1b-5592-46f1-a895-c51ea825df85", 1, 0, 0.0, 270.0, 270, 270, 270.0, 270.0, 270.0, 270.0, 3.7037037037037037, 0.6691261574074073, 2.5535300925925926], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 17, 0, 0.0, 156.11764705882356, 78, 242, 124.0, 241.2, 242.0, 242.0, 0.12028755802105741, 0.032421255872863125, 0.07083339598310313], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 7, 25.925925925925927, 0.5177514792899408], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 2, 7.407407407407407, 0.14792899408284024], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 1, 3.7037037037037037, 0.07396449704142012], "isController": false}, {"data": ["401/Unauthorized", 17, 62.96296296296296, 1.257396449704142], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1352, 27, "401/Unauthorized", 17, "406/Not Acceptable", 7, "Test failed: code expected to contain /200/", 2, "Test failed: code expected to contain /204/", 1, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 15, 1, "401/Unauthorized", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 10, 3, "Test failed: code expected to contain /200/", 2, "Test failed: code expected to contain /204/", 1, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 1, 1, "401/Unauthorized", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 24, 7, "406/Not Acceptable", 7, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 179, 15, "401/Unauthorized", 15, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
