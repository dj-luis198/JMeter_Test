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

    var data = {"OkPercent": 99.23371647509579, "KoPercent": 0.7662835249042146};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.8025016458196181, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.17543859649122806, 500, 1500, "see books"], "isController": true}, {"data": [0.7142857142857143, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.7142857142857143, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=e8f20a84-1fc2-43fe-877d-4da2162a4737"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/2187f536-11c6-4210-8d4c-a4a2dc3de39b"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/61976cd2-d9ef-47b7-b047-edc5a3f79c39"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/3919c01a-f195-4879-a899-d0bbfc78eb85"], "isController": false}, {"data": [0.9285714285714286, 500, 1500, "goToProfile"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=f4c8dafd-8200-4a9c-8622-efa47464a8c4"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/33f61846-c5b9-4665-b80a-ed65969e5c23"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/11368eee-5e91-46b4-9545-402be2b5a5af"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [0.6071428571428571, 500, 1500, "deleteBooks"], "isController": true}, {"data": [0.9333333333333333, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [0.8571428571428571, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/9f6d060c-acbd-4c30-b82b-1e19f9d501f2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/48e47d30-f866-4693-aa87-f106769ec56a"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/5896d3ec-a769-4c23-8b4b-bd5043789109"], "isController": false}, {"data": [0.14285714285714285, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=fedaa173-a61b-4081-a8af-3d8851d2368a"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=146abdb8-ea00-47c5-b319-ddab99ebc100"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=36ae5bf2-7b33-4325-a362-61e6ef5fe00b"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=30021019-0a79-42b0-8736-7076319cf2ce"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.3333333333333333, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/6bbc436d-5ce8-40a4-baa0-f564f0c5f3c8"], "isController": false}, {"data": [0.4318181818181818, 500, 1500, "register"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=2187f536-11c6-4210-8d4c-a4a2dc3de39b"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=33f61846-c5b9-4665-b80a-ed65969e5c23"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=61976cd2-d9ef-47b7-b047-edc5a3f79c39"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/4a9ba2e6-d71e-4084-b70f-778c5484581e"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/f4c8dafd-8200-4a9c-8622-efa47464a8c4"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.4649122807017544, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.4318181818181818, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [0.9642857142857143, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.6785714285714286, 500, 1500, "deleteAccount"], "isController": true}, {"data": [0.42857142857142855, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [0.9285714285714286, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [0.35344827586206895, 500, 1500, "addBook"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=11368eee-5e91-46b4-9545-402be2b5a5af"], "isController": false}, {"data": [0.9912280701754386, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.9710982658959537, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/fedaa173-a61b-4081-a8af-3d8851d2368a"], "isController": false}, {"data": [0.875, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=9f6d060c-acbd-4c30-b82b-1e19f9d501f2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/73931143-7339-496b-b63f-1e1c0562ef5d"], "isController": false}, {"data": [0.90625, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/e8f20a84-1fc2-43fe-877d-4da2162a4737"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/146abdb8-ea00-47c5-b319-ddab99ebc100"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/30021019-0a79-42b0-8736-7076319cf2ce"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=6bbc436d-5ce8-40a4-baa0-f564f0c5f3c8"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=4a9ba2e6-d71e-4084-b70f-778c5484581e"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/36ae5bf2-7b33-4325-a362-61e6ef5fe00b"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1305, 10, 0.7662835249042146, 339.7425287356318, 99, 1969, 118.0, 885.0, 1050.0, 1371.1000000000008, 5.154496656489334, 721.5705818273876, 3.7671080595294995], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 57, 0, 0.0, 1623.4210526315787, 1236, 2438, 1641.0, 1929.8, 2006.9999999999995, 2438.0, 0.24864987480260692, 299.2097391684625, 1.2226094918272712], "isController": true}, {"data": ["deleteBook", 14, 1, 7.142857142857143, 511.00000000000006, 109, 786, 495.0, 773.5, 786.0, 786.0, 0.08753282480930348, 0.01652841495248218, 0.059195782402776044], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 14, 1, 7.142857142857143, 511.00000000000006, 109, 786, 495.0, 773.5, 786.0, 786.0, 0.08755636440958867, 0.016532859825387596, 0.05921170151722672], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=e8f20a84-1fc2-43fe-877d-4da2162a4737", 1, 0, 0.0, 909.0, 909, 909, 909.0, 909.0, 909.0, 909.0, 1.1001100110011, 0.19875034378437842, 0.7584742849284928], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 15, 0, 0.0, 121.53333333333335, 100, 343, 106.0, 203.80000000000007, 343.0, 343.0, 0.12669346937396533, 0.0465862444677185, 0.07154551779620934], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/2187f536-11c6-4210-8d4c-a4a2dc3de39b", 3, 0, 0.0, 418.33333333333337, 210, 798, 247.0, 798.0, 798.0, 798.0, 0.0437885886937864, 0.028151843317131556, 0.028080572827721098], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 15, 0, 0.0, 110.2, 101, 123, 110.0, 118.8, 123.0, 123.0, 0.12669239930065795, 0.09415323815214913, 0.06359364574271308], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/61976cd2-d9ef-47b7-b047-edc5a3f79c39", 3, 0, 0.0, 290.6666666666667, 203, 452, 217.0, 452.0, 452.0, 452.0, 0.06407107618050957, 0.028990493454071717, 0.041087246118360635], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 15, 0, 0.0, 194.66666666666669, 102, 559, 110.0, 424.0000000000001, 559.0, 559.0, 0.1266988200116563, 2.515449997254859, 0.07388289914351598], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 15, 0, 0.0, 195.73333333333332, 101, 1013, 109.0, 609.2000000000003, 1013.0, 1013.0, 0.12669132924542645, 7.631676171155763, 0.07375480899170594], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/3919c01a-f195-4879-a899-d0bbfc78eb85", 1, 0, 0.0, 322.0, 322, 322, 322.0, 322.0, 322.0, 322.0, 3.105590062111801, 0.9917265139751552, 1.8530425077639752], "isController": false}, {"data": ["goToProfile", 14, 1, 7.142857142857143, 212.42857142857144, 108, 258, 213.5, 255.5, 258.0, 258.0, 0.08692736597662895, 0.1985274057924671, 0.056191120291951765], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=f4c8dafd-8200-4a9c-8622-efa47464a8c4", 1, 0, 0.0, 498.0, 498, 498, 498.0, 498.0, 498.0, 498.0, 2.008032128514056, 0.3627792419678715, 1.3844440261044177], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 16, 0, 0.0, 106.8125, 101, 115, 106.0, 115.0, 115.0, 115.0, 0.07115949957081927, 0.052883182786517054, 0.03571873318300889], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 16, 0, 0.0, 135.375, 101, 341, 109.5, 318.6, 341.0, 341.0, 0.07116139849938401, 0.025721301386312994, 0.0402107072331114], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 4, 0, 0.0, 681.25, 595, 768, 681.0, 768.0, 768.0, 768.0, 0.03737793767228893, 10.990354739989721, 0.02131710507872728], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 4, 0, 0.0, 914.5, 759, 1013, 943.0, 1013.0, 1013.0, 1013.0, 0.037234240607662804, 33.50343514958856, 0.021198791283464274], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 4, 0, 0.0, 312.75, 302, 328, 310.5, 328.0, 328.0, 328.0, 0.037479152221576745, 0.06632053107958698, 0.02075261651331447], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 15, 0, 0.0, 136.60000000000002, 104, 312, 112.0, 306.6, 312.0, 312.0, 0.09791442279447762, 0.0727664802212866, 0.049148450504259276], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 15, 0, 0.0, 160.8666666666667, 100, 335, 110.0, 318.8, 335.0, 335.0, 0.09791634027886574, 0.02620027073868087, 0.055842912815290614], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 15, 0, 0.0, 148.79999999999998, 103, 333, 108.0, 319.2, 333.0, 333.0, 0.0979157011090585, 0.026391341314550922, 0.05756372272231759], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 15, 0, 0.0, 152.06666666666666, 101, 337, 111.0, 329.8, 337.0, 337.0, 0.09791506194759586, 0.026391169040562948, 0.05765896714296905], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/33f61846-c5b9-4665-b80a-ed65969e5c23", 3, 0, 0.0, 373.66666666666663, 219, 649, 253.0, 649.0, 649.0, 649.0, 0.09308675685739108, 0.042119333343676305, 0.059694306969095196], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 4, 0, 0.0, 156.25, 103, 299, 111.5, 299.0, 299.0, 299.0, 0.037483015508597665, 0.027856030080119946, 0.02104759171625357], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 16, 0, 0.0, 155.6875, 99, 697, 107.5, 421.2000000000003, 697.0, 697.0, 0.07116139849938401, 4.019928423030052, 0.04145290449695563], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 15, 0, 0.0, 707.6, 102, 1142, 946.0, 1136.0, 1142.0, 1142.0, 0.07167636686831617, 43.00278694140218, 0.03803140559744641], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/11368eee-5e91-46b4-9545-402be2b5a5af", 3, 0, 0.0, 607.6666666666666, 258, 987, 578.0, 987.0, 987.0, 987.0, 0.019393751333320403, 0.026735851854365857, 0.012436748088099348], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 16, 0, 0.0, 188.875, 100, 812, 108.0, 584.5000000000002, 812.0, 812.0, 0.07116393056179476, 1.325766999839881, 0.04152387549870348], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 15, 0, 0.0, 601.4666666666666, 99, 949, 832.0, 905.8000000000001, 949.0, 949.0, 0.07167944950182782, 14.057198707380595, 0.03810304070198074], "isController": false}, {"data": ["deleteBooks", 14, 1, 7.142857142857143, 649.5, 218, 1855, 540.0, 1421.0, 1855.0, 1855.0, 0.0875793688029777, 0.01653720363767164, 0.0599359087141472], "isController": true}, {"data": ["https://demoqa.com/books?book=9781491950296", 15, 0, 0.0, 331.33333333333337, 215, 638, 225.0, 632.0, 638.0, 638.0, 0.09784289040943989, 0.15163737019509874, 0.22005095372357428], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 21, 0, 0.0, 415.0, 142, 1297, 374.0, 1003.0000000000003, 1277.7999999999997, 1297.0, 0.08922122615456515, 0.054804835206270976, 0.040341237997620766], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 15, 0, 0.0, 108.26666666666665, 101, 115, 108.0, 113.2, 115.0, 115.0, 0.07167705187507167, 0.053267809059501514, 0.03597852017947934], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 15, 0, 0.0, 135.60000000000002, 101, 335, 108.0, 319.40000000000003, 335.0, 335.0, 0.07168013456750597, 0.09095350408337834, 0.03686673587781882], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/9f6d060c-acbd-4c30-b82b-1e19f9d501f2", 3, 0, 0.0, 288.0, 202, 440, 222.0, 440.0, 440.0, 440.0, 0.052609427609427606, 0.03339465619739057, 0.03373716549172278], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/48e47d30-f866-4693-aa87-f106769ec56a", 1, 0, 0.0, 334.0, 334, 334, 334.0, 334.0, 334.0, 334.0, 2.9940119760479043, 0.9560956212574849, 1.7864661302395208], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/5896d3ec-a769-4c23-8b4b-bd5043789109", 1, 0, 0.0, 542.0, 542, 542, 542.0, 542.0, 542.0, 542.0, 1.8450184501845017, 0.5891806964944649, 1.1008850322878228], "isController": false}, {"data": ["login", 21, 0, 0.0, 1961.4761904761904, 1269, 3300, 1845.0, 3163.0000000000005, 3294.9, 3300.0, 0.09149409863063833, 20.976494253843843, 0.16694354296737146], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=fedaa173-a61b-4081-a8af-3d8851d2368a", 1, 0, 0.0, 411.0, 411, 411, 411.0, 411.0, 411.0, 411.0, 2.4330900243309004, 0.43957192822384433, 1.6775015206812653], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 16, 0, 0.0, 143.0, 104, 335, 114.0, 327.3, 335.0, 335.0, 0.07127202751100262, 0.05769971758459099, 0.025334978529301715], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=146abdb8-ea00-47c5-b319-ddab99ebc100", 1, 0, 0.0, 515.0, 515, 515, 515.0, 515.0, 515.0, 515.0, 1.941747572815534, 0.3508040048543689, 1.338743932038835], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=36ae5bf2-7b33-4325-a362-61e6ef5fe00b", 1, 0, 0.0, 987.0, 987, 987, 987.0, 987.0, 987.0, 987.0, 1.0131712259371835, 0.18304362968591692, 0.6985340678824722], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 15, 0, 0.0, 828.3333333333333, 213, 1251, 1060.0, 1245.6, 1251.0, 1251.0, 0.0716380273752782, 57.17299908273476, 0.14889609530961956], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=30021019-0a79-42b0-8736-7076319cf2ce", 1, 0, 0.0, 434.0, 434, 434, 434.0, 434.0, 434.0, 434.0, 2.304147465437788, 0.4162766417050691, 1.5886016705069124], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 15, 0, 0.0, 352.8, 205, 1128, 227.0, 721.2000000000003, 1128.0, 1128.0, 0.12657480148851966, 10.278252946028504, 0.2825106718379505], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 6, 2, 33.333333333333336, 753.1666666666667, 108, 1272, 953.0, 1272.0, 1272.0, 1272.0, 0.055695826526065646, 44.42601534652087, 0.09602634934743057], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/6bbc436d-5ce8-40a4-baa0-f564f0c5f3c8", 3, 0, 0.0, 329.3333333333333, 229, 494, 265.0, 494.0, 494.0, 494.0, 0.027969680865941322, 0.028051623290353257, 0.017936286232390755], "isController": false}, {"data": ["register", 22, 4, 18.181818181818183, 706.1818181818181, 272, 1156, 816.5, 913.5, 1121.1999999999996, 1156.0, 0.09111541838543478, 0.02895891315872306, 0.04110871415436609], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=2187f536-11c6-4210-8d4c-a4a2dc3de39b", 1, 0, 0.0, 662.0, 662, 662, 662.0, 662.0, 662.0, 662.0, 1.5105740181268883, 0.27290643882175225, 1.0414699773413896], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=33f61846-c5b9-4665-b80a-ed65969e5c23", 1, 0, 0.0, 218.0, 218, 218, 218.0, 218.0, 218.0, 218.0, 4.587155963302752, 0.8287342316513762, 3.162629013761468], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=61976cd2-d9ef-47b7-b047-edc5a3f79c39", 1, 0, 0.0, 1855.0, 1855, 1855, 1855.0, 1855.0, 1855.0, 1855.0, 0.5390835579514826, 0.09739302560646901, 0.3716728436657682], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818", 16, 0, 0.0, 326.06249999999994, 210, 914, 225.0, 690.7000000000003, 914.0, 914.0, 0.07112533617834678, 5.421505308006045, 0.15882516781134004], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 16, 0, 0.0, 113.37499999999999, 108, 118, 113.5, 116.6, 118.0, 118.0, 0.09220892236585043, 0.07158798171958114, 0.03277739037223589], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/4a9ba2e6-d71e-4084-b70f-778c5484581e", 3, 0, 0.0, 353.0, 222, 586, 251.0, 586.0, 586.0, 586.0, 0.024024793586981764, 0.02425159014102554, 0.015406524533318386], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 16, 0, 0.0, 358.49999999999994, 207, 1104, 226.5, 653.9000000000004, 1104.0, 1104.0, 0.07596511302184471, 5.790415702760383, 0.16963254547224188], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/f4c8dafd-8200-4a9c-8622-efa47464a8c4", 3, 0, 0.0, 335.66666666666663, 201, 601, 205.0, 601.0, 601.0, 601.0, 0.02990162365816464, 0.030213098904603854, 0.019175194858914172], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 8, 0, 0.0, 160.25, 105, 317, 111.0, 317.0, 317.0, 317.0, 0.04197822379640561, 0.03119670733307097, 0.021071100616555163], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 8, 0, 0.0, 164.125, 103, 341, 104.5, 341.0, 341.0, 341.0, 0.04192894092736335, 0.01909118037830387, 0.023472427135362343], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 8, 0, 0.0, 262.5, 104, 905, 113.5, 905.0, 905.0, 905.0, 0.04180536467342172, 4.711926948064673, 0.024127900900383043], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 8, 0, 0.0, 201.625, 105, 624, 110.5, 624.0, 624.0, 624.0, 0.0418668425074052, 1.5486540954930346, 0.02420426832459363], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 1, 1, 100.0, 311.0, 311, 311, 311.0, 311.0, 311.0, 311.0, 3.215434083601286, 0.9483018488745981, 1.9876657958199357], "isController": false}, {"data": ["https://demoqa.com/books", 57, 0, 0.0, 1085.6140350877192, 803, 1969, 964.0, 1470.8, 1537.7999999999993, 1969.0, 0.24576698702609012, 294.0227589122871, 0.4852937966472209], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 22, 4, 18.181818181818183, 706.1818181818181, 272, 1156, 816.5, 913.5, 1121.1999999999996, 1156.0, 0.09057560798876862, 0.02878734699927128, 0.04086516688555772], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 14, 0, 0.0, 144.2857142857143, 100, 410, 108.0, 368.5, 410.0, 410.0, 0.09400452564644898, 0.02533715730314445, 0.05535618062969603], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 14, 0, 0.0, 136.64285714285714, 101, 322, 108.0, 314.5, 322.0, 322.0, 0.09400957554676641, 0.025338518409089385, 0.05526734812417322], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 16, 0, 0.0, 179.81249999999997, 99, 846, 108.5, 493.9000000000003, 846.0, 846.0, 0.09507962918944617, 5.371076340399929, 0.055385741026859996], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 16, 0, 0.0, 231.43749999999997, 101, 845, 114.0, 562.2000000000003, 845.0, 845.0, 0.09507171972857024, 1.7711633918915706, 0.055473977087715544], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 16, 0, 0.0, 123.875, 102, 343, 109.5, 186.20000000000016, 343.0, 343.0, 0.09507397944025194, 0.07065556479885912, 0.047722681086220214], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 14, 0, 0.0, 108.14285714285715, 102, 116, 107.5, 115.0, 116.0, 116.0, 0.09400641929548903, 0.02515406141305078, 0.053613036004458596], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 16, 0, 0.0, 120.375, 100, 310, 109.5, 174.20000000000013, 310.0, 310.0, 0.09507736920919398, 0.03436573367046184, 0.053724748787763545], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 14, 0, 0.0, 141.50000000000003, 101, 567, 110.0, 340.5, 567.0, 567.0, 0.09401083810662171, 0.0698654763663468, 0.047189033971487854], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 14, 0, 0.0, 144.71428571428572, 109, 343, 114.5, 335.5, 343.0, 343.0, 0.09522643485831667, 0.07495361962480784, 0.03385002176604225], "isController": false}, {"data": ["deleteAccount", 14, 1, 7.142857142857143, 529.8571428571429, 117, 811, 508.5, 804.5, 811.0, 811.0, 0.0854403534789481, 0.015966427662535015, 0.05815021825433152], "isController": true}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 21, 0, 0.0, 1047.1904761904761, 772, 1640, 944.0, 1609.0, 1638.5, 1640.0, 0.09224322341747966, 0.04774307462037521, 0.0424282795211259], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 14, 0, 0.0, 304.07142857142856, 210, 894, 220.0, 706.0, 894.0, 894.0, 0.09393955660529282, 0.1455879651685544, 0.2112722645136615], "isController": false}, {"data": ["addBook", 58, 2, 3.4482758620689653, 1084.7758620689651, 549, 1981, 919.0, 1679.8, 1744.1999999999998, 1981.0, 0.27587781466718675, 86.35914360302371, 1.0047392716825694], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=11368eee-5e91-46b4-9545-402be2b5a5af", 1, 0, 0.0, 571.0, 571, 571, 571.0, 571.0, 571.0, 571.0, 1.7513134851138354, 0.3163994089316988, 1.207448555166375], "isController": false}, {"data": ["https://demoqa.com/books-0", 57, 0, 0.0, 201.6666666666666, 103, 593, 114.0, 430.6, 451.29999999999995, 593.0, 0.2465142026779227, 0.18320049632607344, 0.11916458039606616], "isController": false}, {"data": ["https://demoqa.com/books-3", 57, 0, 0.0, 681.8596491228069, 501, 1050, 618.0, 935.6, 996.4, 1050.0, 0.24659418816434422, 72.50687901797109, 0.12401953799280983], "isController": false}, {"data": ["https://demoqa.com/books-1", 57, 0, 0.0, 175.33333333333334, 102, 465, 111.0, 333.6, 350.39999999999986, 465.0, 0.24704949224828038, 0.4371617968299649, 0.12014711634730824], "isController": false}, {"data": ["https://demoqa.com/books-2", 57, 0, 0.0, 875.1578947368423, 695, 1357, 818.0, 1110.8, 1210.1999999999998, 1357.0, 0.24641722326697363, 221.72665065089814, 0.12368989527268011], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 16, 0, 0.0, 112.0625, 105, 117, 112.0, 117.0, 117.0, 117.0, 0.07773367471372146, 0.05807252066015323, 0.027631892183393174], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 173, 2, 1.1560693641618498, 181.28901734104042, 102, 1144, 115.0, 301.4, 404.29999999999984, 1030.7799999999986, 0.758146791242309, 1.5925738864445107, 0.3649249056698863], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 8, 0, 0.0, 113.0, 104, 120, 114.5, 120.0, 120.0, 120.0, 0.04125582738561822, 0.03194909288749536, 0.014665157390981476], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 15, 0, 0.0, 140.66666666666666, 104, 322, 115.0, 317.2, 322.0, 322.0, 0.12827200506246847, 0.10409573848331181, 0.04559668929954934], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/fedaa173-a61b-4081-a8af-3d8851d2368a", 3, 0, 0.0, 283.6666666666667, 199, 431, 221.0, 431.0, 431.0, 431.0, 0.0297050290614201, 0.024763860490331014, 0.01904912345410078], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 8, 0, 0.0, 428.125, 214, 1221, 228.5, 1221.0, 1221.0, 1221.0, 0.041780038542085556, 6.304588435611738, 0.092628059082197], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=9f6d060c-acbd-4c30-b82b-1e19f9d501f2", 1, 0, 0.0, 468.0, 468, 468, 468.0, 468.0, 468.0, 468.0, 2.136752136752137, 0.38603432158119655, 1.473190438034188], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/73931143-7339-496b-b63f-1e1c0562ef5d", 1, 0, 0.0, 356.0, 356, 356, 356.0, 356.0, 356.0, 356.0, 2.8089887640449436, 0.8970110603932585, 1.6760665379213484], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 16, 0, 0.0, 372.43749999999994, 212, 953, 231.5, 759.1000000000001, 953.0, 953.0, 0.09500961972399705, 7.2420769492559565, 0.21215954267713358], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/e8f20a84-1fc2-43fe-877d-4da2162a4737", 3, 0, 0.0, 362.0, 237, 523, 326.0, 523.0, 523.0, 523.0, 0.0212630236019562, 0.025132174055567367, 0.013635467609327379], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/146abdb8-ea00-47c5-b319-ddab99ebc100", 3, 0, 0.0, 325.3333333333333, 229, 494, 253.0, 494.0, 494.0, 494.0, 0.017216049949499587, 0.023733714692750894, 0.011040240364750712], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 15, 0, 0.0, 141.0666666666667, 102, 339, 113.0, 333.6, 339.0, 339.0, 0.0971565515901289, 0.08055264873048773, 0.034536117948053634], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/30021019-0a79-42b0-8736-7076319cf2ce", 3, 0, 0.0, 295.3333333333333, 199, 444, 243.0, 444.0, 444.0, 444.0, 0.018446781036709096, 0.025430376852364264, 0.011829478724712537], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=6bbc436d-5ce8-40a4-baa0-f564f0c5f3c8", 1, 0, 0.0, 565.0, 565, 565, 565.0, 565.0, 565.0, 565.0, 1.7699115044247788, 0.3197594026548673, 1.2202710176991152], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 15, 0, 0.0, 125.13333333333333, 101, 328, 110.0, 210.40000000000006, 328.0, 328.0, 0.0717164617966408, 0.05567830774250921, 0.025492961029274657], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=4a9ba2e6-d71e-4084-b70f-778c5484581e", 1, 0, 0.0, 689.0, 689, 689, 689.0, 689.0, 689.0, 689.0, 1.4513788098693758, 0.2622119920174166, 1.000657656023222], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/36ae5bf2-7b33-4325-a362-61e6ef5fe00b", 3, 0, 0.0, 672.0, 206, 999, 811.0, 999.0, 999.0, 999.0, 0.01775610218044935, 0.024478220291081702, 0.011386562921707427], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 16, 0, 0.0, 109.49999999999999, 103, 119, 110.0, 116.2, 119.0, 119.0, 0.07600444626010622, 0.05648377305072347, 0.038150669314154874], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 16, 0, 0.0, 147.3125, 102, 343, 109.0, 317.8, 343.0, 343.0, 0.07600950118764846, 0.027473649049881234, 0.04295019299287411], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 16, 0, 0.0, 230.75, 101, 993, 112.0, 538.0000000000005, 993.0, 993.0, 0.07600950118764846, 4.293799176068884, 0.044277019002375295], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 16, 0, 0.0, 189.62500000000003, 102, 556, 109.0, 408.3000000000002, 556.0, 556.0, 0.07600877901397611, 1.4160253673361773, 0.04435082564536204], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 4, 40.0, 0.3065134099616858], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 1, 10.0, 0.07662835249042145], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 1, 10.0, 0.07662835249042145], "isController": false}, {"data": ["401/Unauthorized", 4, 40.0, 0.3065134099616858], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1305, 10, "406/Not Acceptable", 4, "401/Unauthorized", 4, "Test failed: code expected to contain /200/", 1, "Test failed: code expected to contain /204/", 1, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 14, 1, "401/Unauthorized", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 6, 2, "Test failed: code expected to contain /200/", 1, "Test failed: code expected to contain /204/", 1, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 1, 1, "401/Unauthorized", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 22, 4, "406/Not Acceptable", 4, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 173, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
