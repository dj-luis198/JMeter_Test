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

    var data = {"OkPercent": 98.42578710644678, "KoPercent": 1.5742128935532234};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.8246460746460746, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.4642857142857143, 500, 1500, "see books"], "isController": true}, {"data": [0.6071428571428571, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.6071428571428571, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=22bbe580-8b58-4399-9644-d86d065471ae"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [0.975, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/c697431a-2416-462b-ab8a-a4ebbe6fe059"], "isController": false}, {"data": [0.975, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [0.9333333333333333, 500, 1500, "goToProfile"], "isController": true}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/2a096c89-2627-4426-b1df-b87b17be0d4c"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/b41596de-ea99-4afa-83cf-a6e3dad63ab3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.7, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/c819f938-4ae9-45f9-b846-a7baed2df171"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.7058823529411765, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [0.9583333333333334, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.7352941176470589, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [0.9583333333333334, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.7142857142857143, 500, 1500, "deleteBooks"], "isController": true}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/2f3803c4-bdb1-4685-8d6f-7e8149c7596c"], "isController": false}, {"data": [0.8409090909090909, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=696ada19-2b9d-4594-b21a-97420d07bc28"], "isController": false}, {"data": [0.18181818181818182, 500, 1500, "login"], "isController": true}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/adbbd9ec-df1f-45e1-8ce0-73cd98e9e978"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=a6512a84-ac76-4f0a-9702-24d2bdfe6f17"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/c122c9bd-16d6-4f4c-a512-7539df259b05"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/10a42fcc-5118-4eca-a359-89ff4967f96e"], "isController": false}, {"data": [0.6764705882352942, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=72a7341f-a52d-43f5-abd4-14a37a1a1283"], "isController": false}, {"data": [0.95, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.35714285714285715, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=97570526-f191-49be-b21d-778b8562297f"], "isController": false}, {"data": [0.45652173913043476, 500, 1500, "register"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/22bbe580-8b58-4399-9644-d86d065471ae"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.9583333333333334, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [0.9166666666666666, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/72a7341f-a52d-43f5-abd4-14a37a1a1283"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.45652173913043476, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=b41596de-ea99-4afa-83cf-a6e3dad63ab3"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [0.5714285714285714, 500, 1500, "deleteAccount"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=c697431a-2416-462b-ab8a-a4ebbe6fe059"], "isController": false}, {"data": [0.4772727272727273, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [0.4032258064516129, 500, 1500, "addBook"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.7857142857142857, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.9333333333333333, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=c819f938-4ae9-45f9-b846-a7baed2df171"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/696ada19-2b9d-4594-b21a-97420d07bc28"], "isController": false}, {"data": [0.9583333333333334, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=2a096c89-2627-4426-b1df-b87b17be0d4c"], "isController": false}, {"data": [0.90625, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/a6512a84-ac76-4f0a-9702-24d2bdfe6f17"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=c122c9bd-16d6-4f4c-a512-7539df259b05"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/2159381e-dedf-434b-b75e-56c05ccb686a"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/97570526-f191-49be-b21d-778b8562297f"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=adbbd9ec-df1f-45e1-8ce0-73cd98e9e978"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/6dce220c-8446-4953-8ce6-4b0c17730a06"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/e6c8348e-fb58-4357-aec1-0967f74058b0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=2f3803c4-bdb1-4685-8d6f-7e8149c7596c"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/46dc225b-2d42-4233-bf31-a3bfa0c668be"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=10a42fcc-5118-4eca-a359-89ff4967f96e"], "isController": false}, {"data": [0.9444444444444444, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.9444444444444444, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1334, 21, 1.5742128935532234, 274.5839580209895, 81, 2167, 97.0, 692.0, 819.5, 1200.1500000000028, 5.215603019888885, 723.6824517830404, 3.8082161386552817], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 56, 0, 0.0, 1252.589285714286, 996, 1873, 1217.0, 1484.7, 1598.25, 1873.0, 0.2428068471530897, 292.1775868549359, 1.1938793705232489], "isController": true}, {"data": ["deleteBook", 14, 1, 7.142857142857143, 674.5, 91, 2167, 532.5, 1689.0, 2167.0, 2167.0, 0.07721922538085625, 0.014580946087191538, 0.05222100935179976], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 14, 1, 7.142857142857143, 674.5, 91, 2167, 532.5, 1689.0, 2167.0, 2167.0, 0.07569326924636537, 0.014292806909173485, 0.051189051712019554], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 20, 0, 0.0, 127.75, 83, 265, 86.0, 259.3, 264.75, 265.0, 0.12196311835301005, 0.04179380686530393, 0.06904494112230461], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=22bbe580-8b58-4399-9644-d86d065471ae", 1, 0, 0.0, 392.0, 392, 392, 392.0, 392.0, 392.0, 392.0, 2.5510204081632653, 0.46087771045918363, 1.7588089923469388], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 20, 0, 0.0, 96.5, 84, 265, 87.5, 91.9, 256.3499999999999, 265.0, 0.12196014342512868, 0.09063639565090129, 0.06121827511769154], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 20, 0, 0.0, 136.95000000000002, 83, 577, 87.5, 259.9, 561.1499999999997, 577.0, 0.12196237460743362, 1.8242784210446077, 0.07129558343750952], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/c697431a-2416-462b-ab8a-a4ebbe6fe059", 3, 0, 0.0, 425.33333333333337, 181, 904, 191.0, 904.0, 904.0, 904.0, 0.027800172361068638, 0.027881618178532706, 0.017827584489357166], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 20, 0, 0.0, 155.35, 83, 605, 88.0, 277.40000000000003, 588.6999999999998, 605.0, 0.12196088714349308, 5.5182596886491, 0.07117561148139792], "isController": false}, {"data": ["goToProfile", 15, 1, 6.666666666666667, 191.46666666666667, 87, 281, 187.0, 248.60000000000002, 281.0, 281.0, 0.0765286599831637, 0.1561862261166807, 0.04946960058416877], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/2a096c89-2627-4426-b1df-b87b17be0d4c", 3, 0, 0.0, 306.3333333333333, 181, 523, 215.0, 523.0, 523.0, 523.0, 0.04263846842621413, 0.03554593673161927, 0.027343028255091745], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/b41596de-ea99-4afa-83cf-a6e3dad63ab3", 3, 0, 0.0, 485.6666666666667, 187, 702, 568.0, 702.0, 702.0, 702.0, 0.046820132657042525, 0.030100833983612952, 0.030024629340616463], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 12, 0, 0.0, 87.25000000000001, 84, 93, 87.0, 91.80000000000001, 93.0, 93.0, 0.1643497911388071, 0.12213885845374238, 0.08249589125522153], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 12, 0, 0.0, 126.66666666666667, 82, 255, 86.5, 254.1, 255.0, 255.0, 0.16399939866887156, 0.06440926904101352, 0.09238312480354238], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 5, 0, 0.0, 523.8, 421, 606, 567.0, 606.0, 606.0, 606.0, 0.03603266000302674, 10.594798437804025, 0.02054987640797619], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 5, 0, 0.0, 701.4, 600, 785, 743.0, 785.0, 785.0, 785.0, 0.036029803853747815, 32.41968084124188, 0.020513062155014628], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 5, 0, 0.0, 155.4, 82, 264, 85.0, 264.0, 264.0, 264.0, 0.03616401102279056, 0.06399334763017236, 0.020024408447189695], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/c819f938-4ae9-45f9-b846-a7baed2df171", 3, 0, 0.0, 900.0, 213, 2019, 468.0, 2019.0, 2019.0, 2019.0, 0.020895002611875324, 0.02481961736026467, 0.013399464565558072], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 15, 0, 0.0, 98.46666666666665, 84, 264, 87.0, 159.00000000000006, 264.0, 264.0, 0.06603217087364964, 0.04907273636215564, 0.03314505452056242], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 15, 0, 0.0, 153.46666666666664, 84, 264, 87.0, 261.0, 264.0, 264.0, 0.06603188019175657, 0.017668686691934866, 0.037658806671861174], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 15, 0, 0.0, 129.73333333333332, 82, 260, 87.0, 255.8, 260.0, 260.0, 0.06603246155810197, 0.01779781190433217, 0.038819865095681035], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 15, 0, 0.0, 97.13333333333333, 83, 252, 85.0, 155.40000000000006, 252.0, 252.0, 0.06603188019175657, 0.01779765520793439, 0.038884007573856655], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 5, 0, 0.0, 119.4, 84, 250, 87.0, 250.0, 250.0, 250.0, 0.03616427259182108, 0.026875987736695164, 0.02030708666044641], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 17, 0, 0.0, 461.8823529411765, 84, 783, 579.0, 779.0, 783.0, 783.0, 0.07747416008895856, 41.01529566361175, 0.041629899670962686], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 12, 0, 0.0, 143.58333333333334, 83, 604, 86.0, 501.10000000000036, 604.0, 604.0, 0.16396130513198887, 12.334899185146472, 0.09521711209487894], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 17, 0, 0.0, 396.3529411764706, 84, 667, 585.0, 637.4, 667.0, 667.0, 0.0774748662419221, 13.40870612416031, 0.04170593816366338], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 12, 0, 0.0, 129.25, 83, 585, 88.0, 437.10000000000053, 585.0, 585.0, 0.16435204207412277, 4.067686291327691, 0.09560452447475827], "isController": false}, {"data": ["deleteBooks", 14, 1, 7.142857142857143, 491.64285714285717, 96, 1132, 459.0, 955.0, 1132.0, 1132.0, 0.07575306664646585, 0.014304098173268907, 0.05184244816325868], "isController": true}, {"data": ["https://demoqa.com/books?book=9781491950296", 15, 0, 0.0, 266.00000000000006, 169, 521, 178.0, 419.6000000000001, 521.0, 521.0, 0.06600631020325544, 0.10229688895758435, 0.14844973867001685], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/2f3803c4-bdb1-4685-8d6f-7e8149c7596c", 3, 0, 0.0, 321.3333333333333, 181, 471, 312.0, 471.0, 471.0, 471.0, 0.1504890895410083, 0.06809239403059945, 0.09650504765487836], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 22, 0, 0.0, 402.6818181818182, 107, 799, 400.0, 724.6, 789.5499999999998, 799.0, 0.09284149846178517, 0.057028615754358275, 0.04197813846465482], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 17, 0, 0.0, 97.17647058823529, 81, 265, 88.0, 124.99999999999987, 265.0, 265.0, 0.07747310088364907, 0.05757522438716498, 0.03888786509198791], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 17, 0, 0.0, 127.7058823529412, 81, 284, 87.0, 268.8, 284.0, 284.0, 0.07747521932323116, 0.08918017261023128, 0.040357610800957046], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=696ada19-2b9d-4594-b21a-97420d07bc28", 1, 0, 0.0, 410.0, 410, 410, 410.0, 410.0, 410.0, 410.0, 2.4390243902439024, 0.4406440548780488, 1.681592987804878], "isController": false}, {"data": ["login", 22, 0, 0.0, 1859.6363636363633, 1233, 3098, 1708.5, 2687.1, 3047.2999999999993, 3098.0, 0.09266513347991273, 25.323137569024997, 0.17473432485026158], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/adbbd9ec-df1f-45e1-8ce0-73cd98e9e978", 3, 0, 0.0, 337.66666666666663, 188, 603, 222.0, 603.0, 603.0, 603.0, 0.034685689840561446, 0.028577305008613614, 0.02224310188343296], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=a6512a84-ac76-4f0a-9702-24d2bdfe6f17", 1, 0, 0.0, 724.0, 724, 724, 724.0, 724.0, 724.0, 724.0, 1.3812154696132597, 0.2495359979281768, 0.9522833218232044], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 12, 0, 0.0, 92.0, 87, 104, 90.0, 101.30000000000001, 104.0, 104.0, 0.16862458546456074, 0.1365134583497274, 0.05994077061435557], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/c122c9bd-16d6-4f4c-a512-7539df259b05", 3, 0, 0.0, 513.6666666666666, 194, 932, 415.0, 932.0, 932.0, 932.0, 0.037994402158082044, 0.031674369767854205, 0.024364899821426308], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/10a42fcc-5118-4eca-a359-89ff4967f96e", 3, 0, 0.0, 334.33333333333337, 186, 604, 213.0, 604.0, 604.0, 604.0, 0.024738799508522518, 0.024811276460207643, 0.015864399424410598], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 17, 0, 0.0, 564.764705882353, 167, 874, 699.0, 868.4, 874.0, 874.0, 0.07744169096209912, 54.54776419147458, 0.16251277645544823], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=72a7341f-a52d-43f5-abd4-14a37a1a1283", 1, 0, 0.0, 419.0, 419, 419, 419.0, 419.0, 419.0, 419.0, 2.3866348448687353, 0.431179146778043, 1.6454728520286397], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 20, 0, 0.0, 288.0, 173, 694, 256.0, 510.10000000000036, 685.5999999999999, 694.0, 0.1218947317096955, 7.470891204761818, 0.2725847130293279], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 7, 2, 28.571428571428573, 612.5714285714286, 87, 994, 696.0, 994.0, 994.0, 994.0, 0.05041084841457882, 43.08163991891055, 0.09073671404086159], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=97570526-f191-49be-b21d-778b8562297f", 1, 0, 0.0, 208.0, 208, 208, 208.0, 208.0, 208.0, 208.0, 4.807692307692308, 0.8685772235576924, 3.3146784855769234], "isController": false}, {"data": ["register", 23, 6, 26.08695652173913, 683.9565217391305, 104, 1419, 604.0, 1222.6000000000001, 1385.3999999999996, 1419.0, 0.09290977249224405, 0.029270996598694417, 0.041918276261149176], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/22bbe580-8b58-4399-9644-d86d065471ae", 3, 0, 0.0, 332.0, 281, 419, 296.0, 419.0, 419.0, 419.0, 0.04365350755933239, 0.028064999163307774, 0.02799394853251459], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 16, 0, 0.0, 99.87500000000001, 84, 254, 89.5, 144.1000000000001, 254.0, 254.0, 0.08767940027290214, 0.06807140939155976, 0.03116728681575818], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818", 12, 0, 0.0, 261.75, 169, 698, 179.0, 593.9000000000003, 698.0, 698.0, 0.1637621627522961, 16.559022719441298, 0.36481326848806583], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 18, 0, 0.0, 312.3888888888889, 171, 818, 180.5, 783.8000000000001, 818.0, 818.0, 0.09718592747770123, 13.052567800682462, 0.21581054750772088], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/72a7341f-a52d-43f5-abd4-14a37a1a1283", 3, 0, 0.0, 786.3333333333334, 178, 1963, 218.0, 1963.0, 1963.0, 1963.0, 0.032676534980230695, 0.02675178563648444, 0.020954679007504712], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 12, 0, 0.0, 102.08333333333333, 84, 271, 87.0, 216.1000000000002, 271.0, 271.0, 0.10233843319858772, 0.07605424576574733, 0.051369096351634856], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 12, 0, 0.0, 98.91666666666666, 83, 250, 85.0, 201.70000000000016, 250.0, 250.0, 0.10234367004400778, 0.02738492733599427, 0.05836787432197319], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 12, 0, 0.0, 129.0, 83, 258, 88.0, 258.0, 258.0, 258.0, 0.10219114854335033, 0.027543708005824893, 0.06007721818661806], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 12, 0, 0.0, 113.83333333333333, 83, 262, 85.5, 258.7, 262.0, 262.0, 0.10218766765164224, 0.0275427697967317, 0.060174964447207296], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 1, 1, 100.0, 96.0, 96, 96, 96.0, 96.0, 96.0, 96.0, 10.416666666666666, 3.0721028645833335, 6.439208984375], "isController": false}, {"data": ["https://demoqa.com/books", 56, 0, 0.0, 812.8214285714288, 653, 1237, 696.0, 1096.1000000000001, 1221.2, 1237.0, 0.24324347803424523, 291.0037648443676, 0.48031085213402713], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 23, 6, 26.08695652173913, 683.9565217391305, 104, 1419, 604.0, 1222.6000000000001, 1385.3999999999996, 1419.0, 0.09144147546784243, 0.02880841321210049, 0.04125582193959297], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 8, 0, 0.0, 108.625, 83, 260, 86.5, 260.0, 260.0, 260.0, 0.04303134295442443, 0.01159829165568471, 0.025339745899919854], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 8, 0, 0.0, 87.5, 82, 98, 87.5, 98.0, 98.0, 98.0, 0.043030417126106016, 0.011598042116020762, 0.025297178818277172], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=b41596de-ea99-4afa-83cf-a6e3dad63ab3", 1, 0, 0.0, 407.0, 407, 407, 407.0, 407.0, 407.0, 407.0, 2.457002457002457, 0.44389204545454547, 1.6939880221130221], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 16, 0, 0.0, 172.12500000000003, 82, 608, 86.5, 603.8, 608.0, 608.0, 0.0896087458135914, 10.099896687416692, 0.05171754763264894], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 16, 0, 0.0, 197.0625, 83, 657, 91.5, 500.20000000000016, 657.0, 657.0, 0.0896087458135914, 3.314626632559338, 0.05180505617348253], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 16, 0, 0.0, 109.625, 84, 267, 88.0, 264.2, 267.0, 267.0, 0.08960974954075004, 0.0665947455083113, 0.0449798938124468], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 8, 0, 0.0, 108.5, 84, 260, 88.0, 260.0, 260.0, 260.0, 0.043030417126106016, 0.011513998332571336, 0.02454078476723234], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 16, 0, 0.0, 139.875, 83, 269, 87.0, 265.5, 269.0, 269.0, 0.0896112551736498, 0.04080199973116623, 0.050165675808881594], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 8, 0, 0.0, 110.125, 84, 267, 89.0, 267.0, 267.0, 267.0, 0.043029722781010984, 0.03197814359018492, 0.021598903817812154], "isController": false}, {"data": ["deleteAccount", 14, 1, 7.142857142857143, 734.5714285714286, 89, 2019, 563.0, 1991.0, 2019.0, 2019.0, 0.07468100541970726, 0.013955804514466777, 0.05082746720703708], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 8, 0, 0.0, 132.25, 88, 266, 90.0, 266.0, 266.0, 266.0, 0.04291269947700147, 0.03377698806490546, 0.015254123642215367], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=c697431a-2416-462b-ab8a-a4ebbe6fe059", 1, 0, 0.0, 499.0, 499, 499, 499.0, 499.0, 499.0, 499.0, 2.004008016032064, 0.36205222945891785, 1.3816695891783568], "isController": false}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 22, 0, 0.0, 997.4545454545455, 758, 1842, 881.0, 1419.3999999999999, 1786.3499999999992, 1842.0, 0.09238534768385734, 0.04781663503168397, 0.042493651131930474], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 8, 0, 0.0, 221.37499999999997, 172, 528, 178.0, 528.0, 528.0, 528.0, 0.043009365289291744, 0.06665611593174414, 0.0967290705676161], "isController": false}, {"data": ["addBook", 62, 11, 17.741935483870968, 810.0161290322579, 444, 1775, 716.5, 1244.8, 1381.7, 1775.0, 0.2825734235137549, 88.3070878786256, 1.0272973546911746], "isController": true}, {"data": ["https://demoqa.com/books-0", 56, 0, 0.0, 166.8214285714285, 84, 449, 89.0, 352.6, 378.7499999999999, 449.0, 0.24406614192446152, 0.1813811855512844, 0.11798119165293795], "isController": false}, {"data": ["https://demoqa.com/books-3", 56, 0, 0.0, 504.5714285714286, 405, 711, 437.5, 652.4000000000001, 695.3, 711.0, 0.24392687420778214, 71.72260015158312, 0.12267806661817168], "isController": false}, {"data": ["https://demoqa.com/books-1", 56, 0, 0.0, 136.51785714285714, 83, 357, 89.5, 264.3, 283.9, 357.0, 0.24417468954932328, 0.432074743616576, 0.11874901894097949], "isController": false}, {"data": ["https://demoqa.com/books-2", 56, 0, 0.0, 636.2678571428572, 565, 874, 602.0, 777.5, 799.7499999999999, 874.0, 0.24362867509505867, 219.21751010406425, 0.12229017480357438], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 18, 0, 0.0, 90.83333333333333, 87, 102, 90.0, 102.0, 102.0, 102.0, 0.09766896731345226, 0.07296558593241308, 0.03471826572470374], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 180, 11, 6.111111111111111, 140.68333333333334, 82, 897, 91.0, 260.40000000000003, 317.9, 622.4099999999992, 0.7336488023183302, 1.524988065470004, 0.3543461622525464], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 12, 0, 0.0, 89.49999999999999, 86, 98, 89.0, 95.9, 98.0, 98.0, 0.09712509712509712, 0.07521504103535354, 0.034524936868686865], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 20, 0, 0.0, 99.8, 86, 264, 90.0, 113.00000000000004, 256.5499999999999, 264.0, 0.11931750387781888, 0.09682895090084716, 0.04241364395656843], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=c819f938-4ae9-45f9-b846-a7baed2df171", 1, 0, 0.0, 1132.0, 1132, 1132, 1132.0, 1132.0, 1132.0, 1132.0, 0.8833922261484098, 0.15959722835689047, 0.6090575309187279], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/696ada19-2b9d-4594-b21a-97420d07bc28", 3, 0, 0.0, 267.3333333333333, 178, 409, 215.0, 409.0, 409.0, 409.0, 0.016485418647206547, 0.02272648045928376, 0.010571704015298469], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 12, 0, 0.0, 245.91666666666669, 173, 530, 175.5, 474.8000000000002, 530.0, 530.0, 0.10211027910142954, 0.1582509891933288, 0.2296484109087815], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=2a096c89-2627-4426-b1df-b87b17be0d4c", 1, 0, 0.0, 507.0, 507, 507, 507.0, 507.0, 507.0, 507.0, 1.9723865877712032, 0.3563393737672584, 1.3598680966469427], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 16, 0, 0.0, 330.81249999999994, 170, 924, 259.0, 765.1000000000001, 924.0, 924.0, 0.08956259865880009, 13.514954592462189, 0.19856395469252042], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/a6512a84-ac76-4f0a-9702-24d2bdfe6f17", 3, 0, 0.0, 669.3333333333334, 180, 1079, 749.0, 1079.0, 1079.0, 1079.0, 0.018222349103764128, 0.025120979314596708, 0.011685555903129991], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=c122c9bd-16d6-4f4c-a512-7539df259b05", 1, 0, 0.0, 778.0, 778, 778, 778.0, 778.0, 778.0, 778.0, 1.2853470437017993, 0.23221601863753213, 0.8861865359897172], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/2159381e-dedf-434b-b75e-56c05ccb686a", 1, 0, 0.0, 322.0, 322, 322, 322.0, 322.0, 322.0, 322.0, 3.105590062111801, 0.9917265139751552, 1.8530425077639752], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 15, 0, 0.0, 93.46666666666667, 87, 113, 91.0, 108.2, 113.0, 113.0, 0.0675255921994436, 0.05598557400129649, 0.02400323785214596], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/97570526-f191-49be-b21d-778b8562297f", 3, 0, 0.0, 266.6666666666667, 190, 414, 196.0, 414.0, 414.0, 414.0, 0.07509198768491401, 0.033977168906910965, 0.048154692623463745], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=adbbd9ec-df1f-45e1-8ce0-73cd98e9e978", 1, 0, 0.0, 539.0, 539, 539, 539.0, 539.0, 539.0, 539.0, 1.8552875695732838, 0.3351837894248608, 1.2791338126159555], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/6dce220c-8446-4953-8ce6-4b0c17730a06", 1, 0, 0.0, 219.0, 219, 219, 219.0, 219.0, 219.0, 219.0, 4.5662100456621, 1.4581549657534247, 2.724564783105023], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/e6c8348e-fb58-4357-aec1-0967f74058b0", 1, 0, 0.0, 184.0, 184, 184, 184.0, 184.0, 184.0, 184.0, 5.434782608695652, 1.7355213994565217, 3.2428243885869565], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=2f3803c4-bdb1-4685-8d6f-7e8149c7596c", 1, 0, 0.0, 181.0, 181, 181, 181.0, 181.0, 181.0, 181.0, 5.524861878453039, 0.9981439917127072, 3.8091332872928176], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 17, 0, 0.0, 89.88235294117646, 85, 101, 90.0, 93.0, 101.0, 101.0, 0.07992778289733511, 0.06205330801111466, 0.02841182907678709], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/46dc225b-2d42-4233-bf31-a3bfa0c668be", 2, 0, 0.0, 207.0, 187, 227, 207.0, 227.0, 227.0, 227.0, 0.0194948874657621, 0.027395647522687177, 0.012117671749958574], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 18, 0, 0.0, 96.72222222222223, 83, 262, 87.0, 108.10000000000025, 262.0, 262.0, 0.09732202235162447, 0.07232622950154904, 0.04885109325071775], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 18, 0, 0.0, 137.22222222222226, 82, 316, 88.0, 274.6000000000001, 316.0, 316.0, 0.09723790333471986, 0.04224615505123897, 0.054548606796929446], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=10a42fcc-5118-4eca-a359-89ff4967f96e", 1, 0, 0.0, 591.0, 591, 591, 591.0, 591.0, 591.0, 591.0, 1.6920473773265652, 0.30569215313028764, 1.1665873519458545], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 18, 0, 0.0, 170.94444444444443, 81, 606, 88.0, 583.5, 606.0, 606.0, 0.09732465341609534, 9.753638945135929, 0.056286936057702706], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 18, 0, 0.0, 212.8888888888889, 83, 729, 88.0, 698.4000000000001, 729.0, 729.0, 0.0972342264477096, 3.1999724840643906, 0.05632959364196197], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 6, 28.571428571428573, 0.4497751124437781], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 1, 4.761904761904762, 0.07496251874062969], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 1, 4.761904761904762, 0.07496251874062969], "isController": false}, {"data": ["401/Unauthorized", 13, 61.904761904761905, 0.974512743628186], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1334, 21, "401/Unauthorized", 13, "406/Not Acceptable", 6, "Test failed: code expected to contain /200/", 1, "Test failed: code expected to contain /204/", 1, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 14, 1, "401/Unauthorized", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 7, 2, "Test failed: code expected to contain /200/", 1, "Test failed: code expected to contain /204/", 1, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 1, 1, "401/Unauthorized", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 23, 6, "406/Not Acceptable", 6, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 180, 11, "401/Unauthorized", 11, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
